import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

export default class DonaldDuckFocusedFlatfoot extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '155_SSK',
            internalName: 'donald duck_focused flatfoot',
        };
    }

    public override setupCardAbilities (registrar) {
        registrar.addWhenPlayedAbility({
            title: '[BAFFLING MYSTERY] When you play this character, you may put the top card of your deck into your inkwell facedown and exerted.',
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.inkCard((context) => ({ target: context.player.getTopCardOfDeck() }))
        });
    }
}
