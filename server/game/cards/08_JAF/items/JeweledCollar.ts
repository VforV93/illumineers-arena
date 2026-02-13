import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';


export default class JeweledCollar extends ItemCard {
    protected override getImplementationId() {
        return {
            id: '120_JAF',
            internalName: 'jeweled collar',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addTriggeredAbility({
            title: '[WELCOME EXTRAVAGANCE] Whenever one of your characters is challenged, you may put the top card of your deck into your inkwell facedown and exerted.',
            when: {
                onAttackDeclared: (event, context) =>
                    event.attack.targets?.some((target) => target.owner === context.source.owner && target.isCharacter())
            },
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.inkCard((context) => ({
                target: context.player.getTopCardOfDeck()
            }))
        });
    }
}
