import {
    getFromDb,
    setInDb,
    deleteFromDb,
} from '../utils/database/wrapper.js';

import {
    getPartyKey,
    getPartiesIndexKey,
    getPartyCounterKey,
} from '../utils/database/keys.js';
/**
 * Get all registered parties for a Discord guild.
 */
export async function getGuildParties(guildId) {
    const partyIds = await getFromDb(getPartiesIndexKey(guildId), []);

    const parties = [];

    for (const partyId of partyIds) {
        const party = await getFromDb(getPartyKey(guildId, partyId));

        if (party) {
            parties.push(party);
        }
    }

    return parties;
}
/**
 * Create a new party.
 */
export async function createParty(guildId, creatorId, instance, options = {}) {
    if (!guildId || !creatorId || !instance) {
        throw new Error('Guild ID, creator ID, and instance are required.');
    }

    const partyId = String(
        (await getFromDb(getPartyCounterKey(guildId), 0)) + 1
    );

    const party = {
        id: partyId,
        guildId,
        creatorId,
        instance,
        name: options.name || instance,
        description: options.description || '',
        members: [creatorId],
        reserves: [],
        createdAt: new Date().toISOString(),
        status: 'open',
    };

    const saved = await setInDb(
        getPartyKey(guildId, partyId),
        party
    );

    if (!saved) {
        throw new Error('Failed to save party.');
    }

    await setInDb(getPartyCounterKey(guildId), Number(partyId));

    const partyIds = await getFromDb(getPartiesIndexKey(guildId), []);

    if (!partyIds.includes(partyId)) {
        partyIds.push(partyId);
        await setInDb(getPartiesIndexKey(guildId), partyIds);
    }

    return party;
}
/**
 * Add a member to a party.
 */
export async function joinParty(guildId, partyId, userId, maxMembers = 12) {
    const party = await getFromDb(getPartyKey(guildId, partyId));

    if (!party) {
        throw new Error('Party not found.');
    }

    if (party.status !== 'open') {
        throw new Error('This party is closed.');
    }

    if (party.members.includes(userId) || party.reserves.includes(userId)) {
        throw new Error('You are already registered.');
    }

    if (party.members.length < maxMembers) {
        party.members.push(userId);
    } else {
        party.reserves.push(userId);
    }

    const saved = await setInDb(getPartyKey(guildId, partyId), party);

    if (!saved) {
        throw new Error('Failed to update party.');
    }

    return party;
}
/**
 * Add a member directly to the reserve list.
 */
export async function joinPartyReserve(guildId, partyId, userId) {
    const party = await getFromDb(getPartyKey(guildId, partyId));

    if (!party) {
        throw new Error('Party not found.');
    }

    if (party.status !== 'open') {
        throw new Error('This party is closed.');
    }

    if (
        party.members.includes(userId) ||
        party.reserves.includes(userId)
    ) {
        throw new Error('You are already registered.');
    }

    party.reserves.push(userId);

    const saved = await setInDb(getPartyKey(guildId, partyId), party);

    if (!saved) {
        throw new Error('Failed to update party.');
    }

    return party;
}
/**
 * Remove a member from a party.
 * Automatically promotes the first reserve member.
 */
export async function leaveParty(guildId, partyId, userId) {
    const party = await getFromDb(getPartyKey(guildId, partyId));

    if (!party) {
        throw new Error('Party not found.');
    }

    const memberIndex = party.members.indexOf(userId);

    if (memberIndex !== -1) {
        party.members.splice(memberIndex, 1);

        if (party.reserves.length > 0) {
            const promotedMember = party.reserves.shift();
            party.members.push(promotedMember);
        }
    } else {
        const reserveIndex = party.reserves.indexOf(userId);

        if (reserveIndex === -1) {
            throw new Error('You are not registered in this party.');
        }

        party.reserves.splice(reserveIndex, 1);
    }

    const saved = await setInDb(getPartyKey(guildId, partyId), party);

    if (!saved) {
        throw new Error('Failed to update party.');
    }

    return party;
}
/**
 * Close a party and stop new registrations.
 */
export async function closeParty(guildId, partyId, userId) {
    const party = await getFromDb(getPartyKey(guildId, partyId));

    if (!party) {
        throw new Error('Party not found.');
    }

    if (party.creatorId !== userId) {
        throw new Error('Only the party creator can close this party.');
    }

    party.status = 'closed';

    const saved = await setInDb(getPartyKey(guildId, partyId), party);

    if (!saved) {
        throw new Error('Failed to close party.');
    }

    return party;
}
/**
 * Get details of a specific party.
 */
export async function getParty(guildId, partyId) {
    const party = await getFromDb(getPartyKey(guildId, partyId));

    if (!party) {
        throw new Error('Party not found.');
    }

    return party;
}
/**
 * Delete a party.
 * Only the party creator can delete it.
 */
export async function deleteParty(guildId, partyId, userId) {
    const party = await getFromDb(getPartyKey(guildId, partyId));

    if (!party) {
        throw new Error('Party not found.');
    }

    if (party.creatorId !== userId) {
        throw new Error('Only the party creator can delete this party.');
    }

    const deleted = await deleteFromDb(getPartyKey(guildId, partyId));

    if (!deleted) {
        throw new Error('Failed to delete party.');
    }

    const partyIds = await getFromDb(getPartiesIndexKey(guildId), []);
    const updatedPartyIds = partyIds.filter(id => id !== String(partyId));

    await setInDb(getPartiesIndexKey(guildId), updatedPartyIds);

    return true;
}
/**
 * Remove a member from a party.
 * Only the party creator can remove other members.
 */
export async function removePartyMember(guildId, partyId, creatorId, targetUserId) {
    const party = await getFromDb(getPartyKey(guildId, partyId));

    if (!party) {
        throw new Error('Party not found.');
    }

    if (party.creatorId !== creatorId) {
        throw new Error('Only the party creator can remove members.');
    }

    if (targetUserId === party.creatorId) {
        throw new Error('The party creator cannot remove themselves this way.');
    }

    const memberIndex = party.members.indexOf(targetUserId);

    if (memberIndex !== -1) {
        party.members.splice(memberIndex, 1);

        if (party.reserves.length > 0) {
            party.members.push(party.reserves.shift());
        }
    } else {
        const reserveIndex = party.reserves.indexOf(targetUserId);

        if (reserveIndex === -1) {
            throw new Error('That user is not registered.');
        }

        party.reserves.splice(reserveIndex, 1);
    }

    const saved = await setInDb(getPartyKey(guildId, partyId), party);

    if (!saved) {
        throw new Error('Failed to update party.');
    }

    return party;
}
