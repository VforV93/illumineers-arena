// rules_text: ROYAL RESOLUTION When you play this character, you may pay 2 to choose one: • Each opponent chooses and discards a card. • Chosen character gets +2 <STRENGTH> this turn. • Banish chosen damaged character.

import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class AnnaDiplomaticQueen extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '85_SSK',
            internalName: 'anna_diplomatic queen',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[ROYAL RESOLUTION] When you play this character, you may pay 2 to choose one:<ul><li>Each opponent chooses and discards a card.</li><li>Chosen character gets +2 <STRENGTH> this turn.</li><li>Banish chosen damaged character.</li></ul>',
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.payInkCost((context) => ({
                target: context.player,
                amount: 2,
            })),
            ifYouDo: {
                title: 'Choose one:',
                immediateEffect: AbilityHelper.immediateEffects.chooseModalEffects({
                    amountOfChoices: 1,
                    choices: () => ({
                        ['Each opponent chooses and discards a card']: AbilityHelper.immediateEffects.selectCard({
                            activePromptTitle: 'Each opponent chooses and discards a card.',
                            controller: RelativePlayer.Opponent,
                            choosingPlayer: RelativePlayer.Opponent,
                            zoneFilter: ZoneName.Hand,
                            immediateEffect: AbilityHelper.immediateEffects.discardSpecificCard(),
                        }),
                        ['Chosen character gets +2 <STRENGTH> this turn']: AbilityHelper.immediateEffects.selectCard({
                            activePromptTitle: 'Chosen character gets +2 <STRENGTH> this turn.',
                            cardTypeFilter: CardType.Character,
                            controller: WildcardRelativePlayer.Any,
                            zoneFilter: ZoneName.Character,
                            immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect({
                                effect: AbilityHelper.ongoingEffects.modifyStats({
                                    strength: 2,
                                    willpower: 0,
                                    lore: 0,
                                    moveCost: 0,
                                    singerValue: 0,
                                }),
                            }),
                        }),
                        ['Banish chosen damaged character']: AbilityHelper.immediateEffects.selectCard({
                            activePromptTitle: 'Banish chosen damaged character.',
                            cardTypeFilter: CardType.Character,
                            controller: WildcardRelativePlayer.Any,
                            zoneFilter: ZoneName.Character,
                            cardCondition: (card) => card.isCharacter() && card.damage > 0,
                            immediateEffect: AbilityHelper.immediateEffects.defeat(),
                        }),
                    }),
                }),
            },
        });
    }
}
