import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { KeywordName } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: ALL FOR ONE AND ONE FOR ALL Whenever one of your characters with Bodyguard is banished, you may draw a card.
// flavor_text: There's no such thing as a lone musketeer.

export default class MusketeerTabard extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '203_TFC',
            internalName: 'musketeer tabard',
        };
    }

    public override setupCardAbilities (registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addTriggeredAbility({
            title: '[ALL FOR ONE AND ONE FOR ALL] Whenever one of your characters with Bodyguard is banished, you may draw a card.',
            optional: true,
            when: {
                onCardBanished: (event, context) =>
                    event.card !== context.source &&
                    event.card.isCharacter() &&
                    event.card.controller === context.source.controller &&
                    event.card.hasSomeKeyword(KeywordName.Bodyguard),
            },
            immediateEffect: AbilityHelper.immediateEffects.draw(),
        });
    }
}
