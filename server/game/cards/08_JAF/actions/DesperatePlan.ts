import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { RelativePlayer, TargetMode, ZoneName } from '../../../core/Constants';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';


export default class DesperatePlan extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '201_JAF',
            internalName: 'desperate plan',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'If you have no cards in your hand, draw until you have 3. Otherwise, choose and discard any number of cards, then draw that many.',
            immediateEffect: AbilityHelper.immediateEffects.conditional({
                condition: (context) => context.player.hand.length === 0,
                onTrue: AbilityHelper.immediateEffects.draw((context) => ({
                    target: context.player,
                    amount: Math.max(0, 3 - context.player.hand.length)
                })),
                onFalse: AbilityHelper.immediateEffects.selectCard({
                    mode: TargetMode.UpToVariable,
                    numCardsFunc: (context) => context.player.hand.length,
                    canChooseNoCards: true,
                    zoneFilter: ZoneName.Hand,
                    controller: RelativePlayer.Self,
                    activePromptTitle: 'Choose any number of cards to discard, then draw that many.',
                    immediateEffect: AbilityHelper.immediateEffects.sequential((ccontext) => {
                        const cards = Array.isArray(ccontext.target) ? ccontext.target : (ccontext.target ? [ccontext.target] : []);
                        return [
                            AbilityHelper.immediateEffects.discardSpecificCard({ target: ccontext.target }),
                            AbilityHelper.immediateEffects.draw({ amount: cards.length, target: ccontext.player })
                        ];
                    })
                })
            })
        });
    }
}
