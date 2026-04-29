import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, GainLoreType, KeywordName, RelativePlayer, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: WELL, NOW YOU KNOW When you play this character, chosen opposing character gains Reckless during their next turn. (They can't quest and must challenge if able.) THANKS FOR VOLUNTEERING Whenever one of your other characters is banished, each opponent loses 1 lore.

export default class LyleTiberiusRourkeCunningMercenary extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '78_INK',
            internalName: 'lyle tiberius rourke_cunning mercenary',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[WELL, NOW YOU KNOW] When you play this character, chosen opposing character gains Reckless during their next turn.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: RelativePlayer.Opponent,
                immediateEffect: AbilityHelper.immediateEffects.delayedCardEffect({
                    title: 'Gains Reckless during their next turn.',
                    when: {
                        onBeginRound: (_event, effectContext) =>
                            effectContext.game.actionPhaseActivePlayer === effectContext.ongoingEffect.target[0].controller,
                    },
                    immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect({
                        effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Reckless }),
                    }),
                }),
            },
        });

        registrar.addTriggeredAbility({
            title: '[THANKS FOR VOLUNTEERING] Whenever one of your other characters is banished, each opponent loses 1 lore.',
            when: {
                onCardBanished: (event, context) =>
                    event.card !== context.source &&
                    event.card.isCharacter() &&
                    event.card.controller === context.source.controller,
            },
            immediateEffect: AbilityHelper.immediateEffects.gainLore((context) => ({
                loreAmount: -1,
                type: GainLoreType.Other,
                target: context.player.opponent,
            })),
        });
    }
}
