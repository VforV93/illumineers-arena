import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class SpookySight extends ActionCard {
    protected override getImplementationId() {
        return {
            id: '165_WHI',
            internalName: 'spooky sight'
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Put all characters with cost 3 or less into their players\' inkwells facedown and exerted.',
            immediateEffect: AbilityHelper.immediateEffects.simultaneous([
                AbilityHelper.immediateEffects.inkCard((context) => ({
                    target: context.source.owner.opponent.getPlayCharacters({ condition: (card) => card.hasCost() && card.cost <= 3 })
                })),
                AbilityHelper.immediateEffects.inkCard((context) => ({
                    target: context.source.owner.getPlayCharacters({ condition: (card) => card.hasCost() && card.cost <= 3 })
                }))
            ])
        });
    }
}
