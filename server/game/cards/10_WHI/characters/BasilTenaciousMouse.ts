import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName, Subtype } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


export default class BasilTenaciousMouse extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '179_WHI',
            internalName: 'basil_tenacious mouse',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[HOLD YOUR GROUND] Whenever you play another Detective character, this character gains Resist +1 until the start of your next turn.',
            when: {
                onUnitEntersPlay: (event, context) =>
                    event.card.controller === context.source.owner &&
                    event.card !== context.source &&
                    event.card.hasSomeSubtype(Subtype.Detective)
            },
            immediateEffect: AbilityHelper.immediateEffects.cardLastingEffectUntilStartOfNextTurn((context) => ({
                target: context.source,
                targetPlayer: context.player,
                effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Resist, amount: 1 })
            }))
        });
    }
}
