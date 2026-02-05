import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class BelleOfTheBall extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '158_SSK',
            internalName: 'belle_of the ball'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[USHERED INTO THE PARTY] When you play this character, your other characters gain Ward until the start of your next turn.',
            immediateEffect: AbilityHelper.immediateEffects.cardLastingEffectUntilStartOfNextTurn((context) => ({
                target: context.source.owner.getPlayCharacters().filter((character) => character.uuid !== context.source.uuid),
                effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Ward }),
                targetPlayer: context.source.owner
            }))
        });
    }
}
