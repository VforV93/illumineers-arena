import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { EventName, KeywordName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Shift 4 SPECULATION Whenever you play a character or location with Boost, you may put the top card of your deck facedown under them.

export default class ScroogeMcDuckCavernProspector extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '18_WHI',
            internalName: 'scrooge mcduck_cavern prospector',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[SPECULATION] Whenever you play a character or location with Boost, you may put the top card of your deck facedown under them.',
            optional: true,
            when: {
                [EventName.OnCardPlayed]: (event, context) =>
                    event.card.controller === context.source.controller &&
                    (event.card.isCharacter() || event.card.isLocation()) &&
                    event.card.hasSomeKeyword(KeywordName.Boost)
            },
            immediateEffect: AbilityHelper.immediateEffects.putCardUnder((context) => ({
                target: context.event.card
            }))
        });
    }
}
