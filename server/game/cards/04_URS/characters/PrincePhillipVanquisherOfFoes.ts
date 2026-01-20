import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

export default class PrincePhillipVanquisherOfFoes extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '87_URS',
            internalName: 'prince phillip_vanquisher of foes',
        };
    }

    public override setupCardAbilities(registrar) {
        registrar.addWhenPlayedAbility({
            title: '[SWIFT AND SURE] When you play this character, banish all opposing damaged characters.',
            immediateEffect: AbilityHelper.immediateEffects.defeat((context) => (
                { target: context.player.opponent.getPlayCharacters({ condition: (card) => card.isCharacter() && card.damage > 0 }) }))
        });
    }
}