import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, KeywordName, Subtype, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class LittleJohnSirReginald extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '176_FAB',
            internalName: 'little john_sir reginald',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[WHAT A BEAUTIFUL BRAWL!] When you play this character, choose one:<ul><li>Chosen Hero character gains Resist +2 this turn.</li><li>Deal 2 damage to chosen Villain character.</li></ul>',
            immediateEffect: AbilityHelper.immediateEffects.chooseModalEffects({
                amountOfChoices: 1,
                choices: () => ({
                    ['Chosen Hero character gains Resist +2 this turn']: AbilityHelper.immediateEffects.selectCard({
                        cardTypeFilter: CardType.Character,
                        zoneFilter: ZoneName.Character,
                        controller: WildcardRelativePlayer.Any,
                        cardCondition: (card) => card.hasSomeSubtype(Subtype.Hero),
                        immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect({
                            effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Resist, amount: 2 })
                        })
                    }),

                    ['Deal 2 damage to chosen Villain character']: AbilityHelper.immediateEffects.selectCard({
                        cardTypeFilter: CardType.Character,
                        zoneFilter: ZoneName.Character,
                        controller: WildcardRelativePlayer.Any,
                        cardCondition: (card) => card.hasSomeSubtype(Subtype.Villain),
                        immediateEffect: AbilityHelper.immediateEffects.damage({ amount: 2 })
                    })
                })
            })
        });
    }
}
