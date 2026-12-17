/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInWithPopup,
  GoogleAuthProvider,
  onAuthStateChanged,
  User,
  signOut,
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  getDocFromServer,
  onSnapshot,
  query,
  orderBy,
  limit,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

// Initialize Firebase App
export const app = initializeApp(firebaseConfig);

// Initialize Firestore with explicit firestoreDatabaseId (Enterprise database instance)
export const db = getFirestore(app, (firebaseConfig as any).firestoreDatabaseId);

// Initialize Firebase Authentication
export const auth = getAuth(app);

// Configure Google Auth Provider with Google Picker & Drive scopes
export const googleAuthProvider = new GoogleAuthProvider();
googleAuthProvider.addScope('https://www.googleapis.com/auth/drive.file');
googleAuthProvider.addScope('https://www.googleapis.com/auth/drive.metadata.readonly');

// In-Memory Cached Token Management (Never store OAuth access tokens in localStorage)
let cachedAccessToken: string | null = null;
let isSigningIn = false;

// Standard Error Handler per Firebase Integration Skill
export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
  shouldThrow = true
) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    operationType,
    path,
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
    },
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  if (shouldThrow) {
    throw new Error(JSON.stringify(errInfo));
  }
  return errInfo;
}

// Verify connection on boot
export async function verifyFirestoreConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.warn('Firestore offline status:', error.message);
    }
  }
}

// Auth State Listener
export const initAuth = (
  onAuthSuccess?: (user: User, token: string | null) => void,
  onAuthFailure?: () => void
) => {
  return onAuthStateChanged(auth, async (user: User | null) => {
    if (user) {
      if (onAuthSuccess) onAuthSuccess(user, cachedAccessToken);
    } else {
      cachedAccessToken = null;
      if (onAuthFailure) onAuthFailure();
    }
  });
};

// Google Sign-In with Popup
export const googleSignIn = async (): Promise<{ user: User; accessToken: string | null }> => {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, googleAuthProvider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    cachedAccessToken = credential?.accessToken || null;

    // Synchronize user to Cloud SQL PostgreSQL database
    try {
      await fetch('/api/users/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          uid: result.user.uid,
          email: result.user.email,
          displayName: result.user.displayName,
          role: 'Verified Contributor',
        }),
      });
    } catch (sqlErr) {
      console.warn('Cloud SQL user sync warning:', sqlErr);
    }

    return { user: result.user, accessToken: cachedAccessToken };
  } catch (error) {
    console.error('Google Sign In Error:', error);
    throw error;
  } finally {
    isSigningIn = false;
  }
};

export const getAccessToken = async (): Promise<string | null> => {
  return cachedAccessToken;
};

export const logout = async () => {
  await signOut(auth);
  cachedAccessToken = null;
};

// ==========================================
// Google Picker API Integration
// ==========================================

let gapiLoaded = false;
let pickerLoaded = false;

function loadGapiScript(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (gapiLoaded) return resolve();
    if ((window as any).gapi) {
      gapiLoaded = true;
      return resolve();
    }
    const script = document.createElement('script');
    script.src = 'https://apis.google.com/js/api.js';
    script.async = true;
    script.defer = true;
    script.onload = () => {
      gapiLoaded = true;
      resolve();
    };
    script.onerror = (e) => reject(new Error('Failed to load Google API script'));
    document.body.appendChild(script);
  });
}

function loadPickerApi(): Promise<void> {
  return new Promise(async (resolve, reject) => {
    if (pickerLoaded && (window as any).google?.picker) return resolve();
    try {
      await loadGapiScript();
      const gapi = (window as any).gapi;
      gapi.load('picker', {
        callback: () => {
          pickerLoaded = true;
          resolve();
        },
        onerror: () => reject(new Error('Failed to load Google Picker module')),
      });
    } catch (err) {
      reject(err);
    }
  });
}

export interface PickedDriveFile {
  id: string;
  name: string;
  mimeType: string;
  url: string;
  iconUrl?: string;
  sizeBytes?: number;
}

/**
 * Open Google Picker to select Google Drive documents with OAuth token
 */
export async function openGooglePicker(
  onFilePicked: (file: PickedDriveFile) => void,
  onError?: (err: any) => void
) {
  try {
    let token = cachedAccessToken;
    if (!token && auth.currentUser) {
      // Prompt user to sign in to refresh Workspace scopes
      const authResult = await googleSignIn();
      token = authResult.accessToken;
    }

    if (!token) {
      throw new Error('Google Workspace OAuth access token required to launch Google Picker. Please sign in with Google.');
    }

    await loadPickerApi();

    const pickerOrigin =
      window.location.ancestorOrigins && window.location.ancestorOrigins.length > 0
        ? window.location.ancestorOrigins[window.location.ancestorOrigins.length - 1]
        : window.location.origin;

    const google = (window as any).google;
    const docsView = new google.picker.DocsView(google.picker.ViewId.DOCS)
      .setIncludeFolders(true)
      .setSelectFolderEnabled(false);

    const picker = new google.picker.PickerBuilder()
      .addView(docsView)
      .setOAuthToken(token)
      .setOrigin(pickerOrigin)
      .setTitle('Select Google Workspace Asset for Community OS')
      .setCallback((data: any) => {
        if (data.action === google.picker.Action.PICKED) {
          const docItem = data.docs[0];
          if (docItem) {
            const picked: PickedDriveFile = {
              id: docItem.id,
              name: docItem.name,
              mimeType: docItem.mimeType,
              url: docItem.url,
              iconUrl: docItem.iconUrl,
              sizeBytes: docItem.sizeBytes,
            };
            onFilePicked(picked);
          }
        }
      })
      .build();

    picker.setVisible(true);
  } catch (err) {
    console.error('Failed to open Google Picker:', err);
    if (onError) onError(err);
    else alert((err as Error).message);
  }
}

// ==========================================
// Firestore Community & Drive Sync Operations
// ==========================================

export async function persistSharedDriveResource(
  communityId: string,
  file: PickedDriveFile,
  user: User
) {
  const path = `communities/${communityId}/driveFiles/${file.id}`;
  try {
    await setDoc(doc(db, 'communities', communityId, 'driveFiles', file.id), {
      id: file.id,
      name: file.name,
      mimeType: file.mimeType,
      url: file.url,
      iconUrl: file.iconUrl || '',
      selectedByUid: user.uid,
      selectedByName: user.displayName || user.email || 'Community Member',
      communityId,
      createdAt: new Date().toISOString(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function subscribeToDriveResources(
  communityId: string,
  onUpdate: (files: PickedDriveFile[]) => void,
  onError?: (errInfo: FirestoreErrorInfo) => void
) {
  const collectionPath = `communities/${communityId}/driveFiles`;
  try {
    return onSnapshot(
      collection(db, 'communities', communityId, 'driveFiles'),
      (snapshot) => {
        const files: PickedDriveFile[] = [];
        snapshot.forEach((d) => {
          files.push(d.data() as PickedDriveFile);
        });
        onUpdate(files);
      },
      (error) => {
        const errInfo = handleFirestoreError(error, OperationType.GET, collectionPath, false);
        if (onError) onError(errInfo);
      }
    );
  } catch (err) {
    const errInfo = handleFirestoreError(err, OperationType.GET, collectionPath, false);
    if (onError) onError(errInfo);
    return () => {};
  }
}
