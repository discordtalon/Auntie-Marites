import {
    ActionRowBuilder,
    StringSelectMenuBuilder,
    ButtonBuilder,
    ButtonStyle,
    EmbedBuilder,
} from 'discord.js';

import {
    getGuildParties,
    joinParty,
    leaveParty,
    joinPartyReserve,
} from '../services/partyService.js';

const instances = [
    { label: '🏰 Ancient Tower (AT)', value: 'Ancient Tower (AT)' },
    { label: '🔮 Mystic Tower (MT)', value: 'Mystic Tower (MT)' },
    { label: '🌀 Distortion Tower (DT)', value: 'Distortion Tower (DT)' },
    { label: '⚔️ Battle of the Nine (BoTN)', value: 'Battle of the Nine (BoTN)' },
    { label: '👑 Game Master Challenges', value: 'Game Master Challenges' },
    { label: '⏳ Time Waved Challenge', value: 'Time Waved Challenge' },
    { label: '🌳 Elysian Garden', value: 'Elysian Garden' },
    { label: '✨ Sanctuary', value: 'Sanctuary' },
    { label: '🏛️ Old Glast Heim (OGH)', value: 'Old Glast Heim (OGH)' },
    { label: '💀 Old Glast Heim Hard', value: 'Old Glast Heim Hard' },
    { label: '🕷️ Faceworm Nest', value: 'Faceworm Nest' },
    { label: '🧬 Biolabs Level 4', value: 'Biolabs Level 4' },
    { label: '🐱 Malangdo Instance', value: 'Malangdo Instance' },
    { label: '🗼 Endless Tower', value: 'Endless Tower' },
    { label: '👥 Gramps Party', value: 'Gramps Party' },
];

const MAX_MEMBERS = 12;

function buildPartyEmbed(party) {
    return new EmbedBuilder()
        .setColor(0x5865F2)
        .setTitle(`🏰 ${party.instance}`)
        .setDescription(
            `**Party Leader:** <@${party.creatorId}>\n` +
            `**Status:** ${party.status}\n\n` +
            `**Main Members (${party.members.length}/${MAX_MEMBERS})**\n` +
            `${party.members.map(id => `<@${id}>`).join('\n') || 'None'}\n\n` +
            `**Reserve Members (${party.reserves.length})**\n` +
            `${party.reserves.map(id => `<@${id}>`).join('\n') || 'None'}`
        )
        .setFooter({
            text: `Party ID: ${party.id} • Talon Tales Party Organizer`,
        });
}

function buildPartyButtons(partyId) {
    return new ActionRowBuilder().addComponents(
        new ButtonBuilder()
            .setCustomId(`party_join:${partyId}`)
            .setLabel('Join Party')
            .setStyle(ButtonStyle.Success),

        new ButtonBuilder()
            .setCustomId(`party_leave:${partyId}`)
            .setLabel('Leave Party')
            .setStyle(ButtonStyle.Danger),

        new ButtonBuilder()
            .setCustomId(`party_reserve:${partyId}`)
            .setLabel('Join Reserve')
            .setStyle(ButtonStyle.Secondary),
    );
}

async function handlePartyAction(interaction, args, action) {
    try {
        const partyId = args[0];

        if (!partyId) {
            throw new Error('Invalid party ID.');
        }

        let party;

        if (action === 'join') {
            party = await joinParty(
                interaction.guildId,
                partyId,
                interaction.user.id,
                MAX_MEMBERS
            );
        } else if (action === 'leave') {
            party = await leaveParty(
                interaction.guildId,
                partyId,
                interaction.user.id
            );
        } else if (action === 'reserve') {
            party = await joinPartyReserve(
                interaction.guildId,
                partyId,
                interaction.user.id
            );
        }

        await interaction.update({
            embeds: [buildPartyEmbed(party)],
            components: [buildPartyButtons(partyId)],
        });

    } catch (error) {
        await interaction.reply({
            content: `❌ ${error.message}`,
            flags: ['Ephemeral'],
        });
    }
}

export const partyCreateHandler = {
    customId: 'party_create',

    async execute(interaction) {
        const menu = new StringSelectMenuBuilder()
            .setCustomId('party_instance')
            .setPlaceholder('Choose an instance')
            .addOptions(instances);

        const row = new ActionRowBuilder().addComponents(menu);

        await interaction.reply({
            content: '🏰 **Choose the instance for your party:**',
            components: [row],
            flags: ['Ephemeral'],
        });
    },
};

export const partyMyHandler = {
    customId: 'party_my',

    async execute(interaction) {
        const guildId = interaction.guildId;
        const userId = interaction.user.id;

        const parties = await getGuildParties(guildId);

        const myParties = parties.filter(party =>
            party.creatorId === userId ||
            party.members?.includes(userId) ||
            party.reserves?.includes(userId)
        );

        if (myParties.length === 0) {
            return interaction.reply({
                content: '📋 You are not currently participating in any parties.',
                flags: ['Ephemeral'],
            });
        }

        const embed = new EmbedBuilder()
            .setColor(0x5865F2)
            .setTitle('📋 My Parties')
            .setDescription(
                myParties.map(party =>
                    `**${party.instance}**\n` +
                    `Party ID: \`${party.id}\`\n` +
                    `Status: ${party.status || 'open'}\n` +
                    `Members: ${party.members?.length || 0}/${MAX_MEMBERS}\n` +
                    `Reserves: ${party.reserves?.length || 0}`
                ).join('\n\n')
            );

        await interaction.reply({
            embeds: [embed],
            flags: ['Ephemeral'],
        });
    },
};

export const partyJoinHandler = {
    customId: 'party_join',
    async execute(interaction, client, args) {
        await handlePartyAction(interaction, args, 'join');
    },
};

export const partyLeaveHandler = {
    customId: 'party_leave',
    async execute(interaction, client, args) {
        await handlePartyAction(interaction, args, 'leave');
    },
};

export const partyReserveHandler = {
    customId: 'party_reserve',
    async execute(interaction, client, args) {
        await handlePartyAction(interaction, args, 'reserve');
    },
};
