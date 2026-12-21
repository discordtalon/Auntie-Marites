import {
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
    EmbedBuilder,
} from 'discord.js';

import { createParty } from '../../../services/partyService.js';

export const partyInstanceHandler = {
    customId: 'party_instance',

    async execute(interaction) {
        const instance = interaction.values[0];

        const party = await createParty(
            interaction.guildId,
            interaction.user.id,
            instance
        );

        const embed = new EmbedBuilder()
            .setColor(0x5865F2)
            .setTitle(`🏰 ${instance}`)
            .setDescription(
                `**Party Leader:** <@${interaction.user.id}>\n` +
                `**Status:** Open\n\n` +
                `**Main Members (1/12)**\n` +
                `<@${interaction.user.id}>\n\n` +
                `**Reserve Members (0)**`
            )
            .setFooter({
                text: `Party ID: ${party.id} • Talon Tales Party Organizer`,
            });

        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setCustomId(`party_join:${party.id}`)
                .setLabel('Join Party')
                .setStyle(ButtonStyle.Success),

            new ButtonBuilder()
                .setCustomId(`party_leave:${party.id}`)
                .setLabel('Leave Party')
                .setStyle(ButtonStyle.Danger),

            new ButtonBuilder()
                .setCustomId(`party_reserve:${party.id}`)
                .setLabel('Join Reserve')
                .setStyle(ButtonStyle.Secondary),
        );

        await interaction.channel.send({
            embeds: [embed],
            components: [row],
        });

        await interaction.update({
            content: `✅ Your **${instance}** party has been created!`,
            embeds: [],
            components: [],
        });
    },
};
export default {
    name: partyInstanceHandler.customId,
    execute: partyInstanceHandler.execute,
};
