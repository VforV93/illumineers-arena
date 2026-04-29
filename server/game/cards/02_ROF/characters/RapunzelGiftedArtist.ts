import AbilityHelper from '../../../AbilityHelper';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { EventName } from '../../../core/Constants';

// rules_text: Shift 3 (You may pay 3 to play this on top of one of your characters named Rapunzel.) LET YOUR POWER SHINE Whenever you remove 1 or more damage from one of your characters, you may draw a card.
// Note: Shift 3 is handled by the engine via keywords[] in the card JSON — no code required.

export default class RapunzelGiftedArtist extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '19_ROF',
            internalName: 'rapunzel_gifted artist',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[LET YOUR POWER SHINE] Whenever you remove 1 or more damage from one of your characters, you may draw a card.',
            optional: true,
            when: {
                [EventName.OnDamageHealed]: (event, context) =>
                    event.isRemoving &&
                    event.player === context.source.controller &&
                    event.card?.isCharacter() &&
                    event.card.controller === context.source.controller &&
                    event.damageHealed >= 1,
            },
            immediateEffect: AbilityHelper.immediateEffects.draw({ amount: 1 }),
        });
    }
}
