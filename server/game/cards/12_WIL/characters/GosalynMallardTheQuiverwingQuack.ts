import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction, CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


// rules_text: \Heroic Intervention\ When you play this character, you may ready chosen character with cost 2 or less. If you do, they can't quest or challenge for the rest of this turn.
// flavor_text: "I bet Dad never caught any flowers like this!"

export default class GosalynMallardTheQuiverwingQuack extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '1_WIL',
            internalName: 'gosalyn mallard_the quiverwing quack',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[Heroic Intervention] When you play this character, you may ready chosen character with cost 2 or less. If you do, they can\'t quest or challenge for the rest of this turn.',
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: WildcardRelativePlayer.Any,
                cardCondition: (card) => card.hasCost() && card.cost <= 2,
                immediateEffect: AbilityHelper.immediateEffects.sequential([
                    AbilityHelper.immediateEffects.ready(),
                    AbilityHelper.immediateEffects.forThisTurnCardEffect({
                        effect: [
                            AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.Quest }),
                            AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.Attack }),
                        ],
                    }),
                ]),
            },
        });
    }
}
