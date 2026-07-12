import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \I Got 'Em!\ When you play this character, each player draws a card.
// flavor_text: “Most things are, like, whatever. But my friends are, like, <yeah>!”

export default class MiriamMendelsohnTicketHolder extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '9_ATV',
            internalName: 'miriam mendelsohn_ticket holder',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[I Got \'Em!] When you play this character, each player draws a card.',
            immediateEffect: AbilityHelper.immediateEffects.sequential((context) => [
                AbilityHelper.immediateEffects.draw({ amount: 1 }),
                AbilityHelper.immediateEffects.draw({ amount: 1, target: context.player.opponent }),
            ]),
        });
    }
}
