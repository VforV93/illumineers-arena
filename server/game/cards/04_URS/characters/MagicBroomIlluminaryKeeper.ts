import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { EventName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: NICE AND TIDY Whenever you play another character, you may banish this character to draw a card.
// flavor_text: Just a few barnacles away from retirement...

export default class MagicBroomIlluminaryKeeper extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '48_URS',
            internalName: 'magic broom_illuminary keeper',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[NICE AND TIDY] Whenever you play another character, you may banish this character to draw a card.',
            optional: true,
            when: {
                [EventName.OnCardPlayed]: (event, context) =>
                    event.card !== context.source &&
                    event.card.isCharacter() &&
                    event.card.controller === context.source.controller,
            },
            cost: [AbilityHelper.costs.defeatSelf()],
            immediateEffect: AbilityHelper.immediateEffects.draw({ amount: 1 }),
        });
    }
}
