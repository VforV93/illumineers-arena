import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


export default class RamaVigilantFather extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '109_WHI',
            internalName: 'rama_vigilant father',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[PROTECTION OF THE PACK] Whenever you play another character with 5 <STRENGTH> or more, you may ready this character. If you do, he can\'t quest for the rest of this turn.',
            when: {
                onCardPlayed: (event, context) =>
                    event.card !== context.source &&
                    event.card.isCharacter() &&
                    event.card.owner === context.source.owner &&
                    event.card.getStrength() >= 5
            },
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.ready(),
            ifYouDo: (ifYouDoContext) => {
                return {
                    title: 'He can\'t quest for the rest of this turn.',
                    immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect(() => ({
                        effect: AbilityHelper.ongoingEffects.cardCannot({
                            cannot: AbilityRestriction.Quest
                        })
                    }))
                };
            }
        });
    }
}
