import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { EventName, GainLoreType } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Shift 5 (You may pay 5 to play this on top of one of your characters named Gramma Tala.) DO YOU KNOW WHO YOU ARE? Whenever a card is put into your inkwell, gain 1 lore.
// flavor_text: She will always be with you, no matter how far your journey takes you.

export default class GrammaTalaSpiritOfTheOcean extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '143_INK',
            internalName: 'gramma tala_spirit of the ocean',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[DO YOU KNOW WHO YOU ARE?] Whenever a card is put into your inkwell, gain 1 lore.',
            when: {
                [EventName.OnCardInked]: (event, context) =>
                    event.player === context.source.controller,
            },
            immediateEffect: AbilityHelper.immediateEffects.gainLore({
                loreAmount: 1,
                type: GainLoreType.Other,
            }),
        });
    }
}
