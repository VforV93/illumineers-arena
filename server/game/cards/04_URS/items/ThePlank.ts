import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { AbilityRestriction, CardType, RelativePlayer, Subtype, ZoneName } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: WALK! 2 , Banish this item — Choose one: • Banish chosen Hero character. • Ready chosen Villain character. They can't quest for the rest of this turn.
// flavor_text: It's a once-in-a-lifetime view.

export default class ThePlank extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '133_URS',
            internalName: 'the plank',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[WALK!] 2 <INK_COST>, Banish this item — Choose one: • Banish chosen Hero character. • Ready chosen Villain character. They can\'t quest for the rest of this turn.',
            cost: [
                AbilityHelper.costs.abilityActivationResourceCost(2),
                AbilityHelper.costs.defeatSelf(),
            ],
            immediateEffect: AbilityHelper.immediateEffects.chooseModalEffects({
                amountOfChoices: 1,
                choices: () => ({
                    ['Banish chosen Hero character']: AbilityHelper.immediateEffects.selectCard({
                        activePromptTitle: 'Choose a Hero character to banish.',
                        cardTypeFilter: CardType.Character,
                        zoneFilter: ZoneName.Character,
                        cardCondition: (card) => card.hasSomeSubtype(Subtype.Hero),
                        immediateEffect: AbilityHelper.immediateEffects.defeat()
                    }),
                    ['Ready chosen Villain character. They can\'t quest for the rest of this turn']: AbilityHelper.immediateEffects.selectCard({
                        activePromptTitle: 'Choose a Villain character to ready.',
                        cardTypeFilter: CardType.Character,
                        controller: RelativePlayer.Self,
                        zoneFilter: ZoneName.Character,
                        cardCondition: (card) => card.hasSomeSubtype(Subtype.Villain),
                        immediateEffect: AbilityHelper.immediateEffects.simultaneous([
                            AbilityHelper.immediateEffects.ready(),
                            AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                                target: context.target,
                                effect: AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.Quest })
                            }))
                        ])
                    })
                })
            })
        });
    }
}
