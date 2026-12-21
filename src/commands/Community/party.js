
import {
    SlashCommandBuilder,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
    EmbedBuilder,
} from 'discord.js';

import { withErrorHandling } from '../../utils/errorHandler.js';

export default {
    data: new SlashCommandBuilder()
        .setName('party')
        .setDescription('Open the Talon Tales Party Organizer'),

    category: 'Community',

    execute: withErrorHandling(async (interaction) => {
        const embed = new EmbedBuilder()
            .setColor(0x5865F2)
            .setTitle('🏰 Talon Tales Party Organizer')
            .setDescription(
                'Welcome to the Party Organizer!\n\n' +
                'Create a party for an instance or check the parties you are participating in.\n\n' +
                '**Choose an option below:**'
            )
            .setFooter({ text: 'Talon Tales • Party Organizer' });

        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setCustomId('party_create')
                .setLabel('Create Party')
                .setEmoji('🏰')
                .setStyle(ButtonStyle.Success),

            new ButtonBuilder()
                .setCustomId('party_my')
                .setLabel('My Parties')
                .setEmoji('📋')
                .setStyle(ButtonStyle.Primary),
        );

        await interaction.reply({
            embeds: [embed],
            components: [row],
        });
    }, { type: 'command', commandName: 'party' }),
};
