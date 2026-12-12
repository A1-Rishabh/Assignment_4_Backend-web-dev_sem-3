
import { EventEmitter } from 'events';

const eventEmitter = new EventEmitter();

eventEmitter.on('userRegistered', (username) => {
  console.log(`New user registered: ${username}`);
});

eventEmitter.on('userLoggedIn', (username) => {
  console.log(`User logged in: ${username}`);
});

eventEmitter.on('noteCreated', (title) => {
  console.log(`New note created: ${title}`);
});

export default eventEmitter;
