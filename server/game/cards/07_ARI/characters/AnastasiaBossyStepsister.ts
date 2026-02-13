import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


export default class AnastasiaBossyStepsister extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '113_ARI',
            internalName: 'anastasia_bossy stepsister',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[OH, I HATE THIS!] Whenever this character is challenged, the challenging player chooses and discards a card.',
            when: {
                onAttackDeclared: (event, context) => event.attack.targets.includes(context.source)
            },
            immediateEffect: AbilityHelper.immediateEffects.discardCardsFromOwnHand((context) => ({
                target: context.player.opponent,
                amount: 1
            }))
        });
    }
}
