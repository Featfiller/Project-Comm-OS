import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import express from 'express';
import { createApp } from './governance/api.ts';

process.umask(0o077);
const directory = resolve(process.env.COMM_DATA || '.community');
const dist = resolve('dist');
if (directory === dist || directory.startsWith(dist + '/')) throw Error('Keep data outside dist');
mkdirSync(directory, { recursive: true });
const db = new DatabaseSync(resolve(directory, 'workspace.sqlite'));
const app = createApp(db);
app.use(express.static(dist, {dotfiles:'deny'}));
const port = Number(process.env.PORT || 3000);
app.listen(port, '127.0.0.1', () => console.log('Community OS http://127.0.0.1:' + port));
