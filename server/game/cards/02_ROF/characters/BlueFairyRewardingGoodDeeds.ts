import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { Subtype } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Evasive (Only characters with Evasive can challenge this character.) ETHEREAL GLOW Whenever you play a Floodborn character, you may draw a card.
// flavor_text: To make Geppetto's wish come true will be entirely up to you. —Blue Fairy

export default class BlueFairyRewardingGoodDeeds extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '36_ROF',
            internalName: 'blue fairy_rewarding good deeds',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[ETHEREAL GLOW] Whenever you play a Floodborn character, you may draw a card.',
            optional: true,
            when: {
                onCardPlayed: (event, context) =>
                    event.card.controller === context.source.controller &&
                    event.card.isCharacter() &&
                    event.card.hasSomeSubtype(Subtype.Floodborn),
            },
            immediateEffect: AbilityHelper.immediateEffects.draw({ amount: 1 }),
        });
    }
}
