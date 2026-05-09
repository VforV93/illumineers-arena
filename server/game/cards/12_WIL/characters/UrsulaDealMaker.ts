import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


// rules_text: \Quite the Bargain\ When you play this character and whenever she quests, another chosen character gets +1 {L} this turn. \By the Way\ At the end of your turn, if this character is exerted, put chosen character of yours into your inkwell facedown and exerted.

export default class UrsulaDealMaker extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '161_WIL',
            internalName: 'ursula_deal maker',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        // Quite the Bargain is one printed ability with two trigger conditions. Display it as a single
        // panel entry; the two registered triggers below carry the actual mechanics and are hidden
        // from the panel via `hideFromPanel: true`.
        this.addPrintedTextAbility({
            name: '[Quite the Bargain]',
            text: 'When you play this character and whenever she quests, another chosen character gets +1 <LORE> this turn.'
        });

        registrar.addWhenPlayedAbility({
            title: '[Quite the Bargain] When you play this character, another chosen character gets +1 <LORE> this turn.',
            hideFromPanel: true,
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: RelativePlayer.Self,
                cardCondition: (card, context) => card !== context.source,
                immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                    target: context.target,
                    effect: AbilityHelper.ongoingEffects.modifyStats({ strength: 0, willpower: 0, lore: 1, moveCost: 0, singerValue: 0 }),
                })),
            },
        });

        registrar.addWhenQuestTriggeredAbility({
            title: '[Quite the Bargain] Whenever this character quests, another chosen character gets +1 <LORE> this turn.',
            hideFromPanel: true,
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: RelativePlayer.Self,
                cardCondition: (card, context) => card !== context.source,
                immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                    target: context.target,
                    effect: AbilityHelper.ongoingEffects.modifyStats({ strength: 0, willpower: 0, lore: 1, moveCost: 0, singerValue: 0 }),
                })),
            },
        });

        registrar.addTriggeredAbility({
            title: '[By the Way] At the end of your turn, if this character is exerted, put chosen character of yours into your inkwell facedown and exerted.',
            when: {
                onRoundEnded: (_event, context) =>
                    context.game.actionPhaseActivePlayer === context.source.owner &&
                    context.source.exerted,
            },
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: RelativePlayer.Self,
                immediateEffect: AbilityHelper.immediateEffects.inkCard(),
            },
        });
    }
}
