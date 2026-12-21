
import {
    ActionRowBuilder,
    StringSelectMenuBuilder,
    EmbedBuilder,
} from 'discord.js';

import { getGuildParties } from '../services/partyService.js';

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
                    `Members: ${party.members?.length || 0}\n`
                ).join('\n')
            );

        await interaction.reply({
            embeds: [embed],
            flags: ['Ephemeral'],
        });
    },
};
