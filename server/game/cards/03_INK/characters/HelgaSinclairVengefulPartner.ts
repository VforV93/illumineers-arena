import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { DefeatCardSystem } from '../../../gameSystems/DefeatCardSystem';
import { DefeatSourceType } from '../../../IDamageOrDefeatSource';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: NOTHING PERSONAL When this character is challenged and banished, banish the challenging character.
// flavor_text: You said we were in this together!

export default class HelgaSinclairVengefulPartner extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '75_INK',
            internalName: 'helga sinclair_vengeful partner',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[NOTHING PERSONAL] When this character is challenged and banished, banish the challenging character.',
            when: {
                onCardBanished: (event, context) =>
                    event.card === context.source &&
                    event.defeatSource?.type === DefeatSourceType.Attack,
            },
            immediateEffect: AbilityHelper.immediateEffects.defeat((context) => ({
                target: DefeatCardSystem.defeatSourceCard(context.event),
            })),
        });
    }
}
