import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Shift 3 (You may pay 3 to play this on top of one of your characters named Belle.) THORNY ARROWS Whenever this character is challenged, the challenging character's player discards all cards in their hand.
// flavor_text: She slips through the trees as easily as shadow.

export default class BelleHiddenArcher extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '72_ROF',
            internalName: 'belle_hidden archer',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[THORNY ARROWS] Whenever this character is challenged, the challenging character\'s player discards all cards in their hand.',
            when: {
                onAttackDeclared: (event, context) =>
                    event.attack.targets.some((t) => t === context.source),
            },
            immediateEffect: AbilityHelper.immediateEffects.discardEntireHand((context) => ({
                target: context.event.attack.attacker.controller,
            })),
        });
    }
}
