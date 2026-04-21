import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import { ViewCardInteractMode } from '../../../gameSystems/ViewCardSystem';

// rules_text: \No Secrets\ When you play this character, look at chosen opponent's hand.
// flavor_text: "Amazu says he'll be back this way in a few weeks. He's stuck in the desert right now."

export default class DoloresMadrigalHearsEverything extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '9_WIL',
            internalName: 'dolores madrigal_hears everything',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[No Secrets] When you play this character, look at chosen opponent\'s hand.',
            immediateEffect: AbilityHelper.immediateEffects.lookAt((context) => ({
                target: context.player.opponent.hand,
                interactMode: ViewCardInteractMode.ViewOnly,
            })),
        });
    }
}
