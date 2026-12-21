import {
    partyCreateHandler,
    partyMyHandler,
} from '../../../handlers/partyButtons.js';

function fromCustomId(handler) {
    return {
        name: handler.customId,
        execute: handler.execute,
    };
}

export default [
    fromCustomId(partyCreateHandler),
    fromCustomId(partyMyHandler),
];
