import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { CardType, RelativePlayer, Subtype, ZoneName } from '../../../core/Constants';
import { CostAdjustType } from '../../../core/cost/CostAdjuster';
import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: Draw a card. If you have a Seven Dwarfs character and a Princess character in play, you may play a Seven Dwarfs character for free.

export default class RightBehindYou extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '64_WIL',
            internalName: 'right behind you',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Draw a card. If you have a Seven Dwarfs character and a Princess character in play, you may play a Seven Dwarfs character for free.',
            immediateEffect: AbilityHelper.immediateEffects.sequential([
                AbilityHelper.immediateEffects.draw({ amount: 1 }),
                AbilityHelper.immediateEffects.conditional((context) => ({
                    condition: () => {
                        const characters = context.player.getPlayCharacters();
                        return (
                            characters.some((c) => c.hasSomeSubtype(Subtype.Seven_Dwarfs)) &&
                            characters.some((c) => c.hasSomeSubtype(Subtype.Princess))
                        );
                    },
                    onTrue: AbilityHelper.immediateEffects.optional({
                        title: 'Play a Seven Dwarfs character for free?',
                        playerChoosingOptional: RelativePlayer.Self,
                        innerSystem: AbilityHelper.immediateEffects.selectCard({
                            zoneFilter: ZoneName.Hand,
                            cardTypeFilter: CardType.Character,
                            controller: RelativePlayer.Self,
                            cardCondition: (card) => card.isCharacter() && card.hasSomeSubtype(Subtype.Seven_Dwarfs),
                            immediateEffect: AbilityHelper.immediateEffects.playCardFromHand({
                                playAsType: CardType.Character,
                                adjustCost: { costAdjustType: CostAdjustType.Free },
                            }),
                        }),
                    }),
                    onFalse: AbilityHelper.immediateEffects.noAction(),
                })),
            ]),
        });
    }
}
