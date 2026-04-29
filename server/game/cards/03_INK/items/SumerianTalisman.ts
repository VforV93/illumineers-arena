import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { DefeatSourceType } from '../../../IDamageOrDefeatSource';
import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: SOURCE OF MAGIC During your turn, whenever one of your characters is banished in a challenge, you may draw a card.
// flavor_text: Summoned spirit from the dark Show thyself before this arc. —Lena Sabrewing

export default class SumerianTalisman extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '133_INK',
            internalName: 'sumerian talisman',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addTriggeredAbility({
            title: '[SOURCE OF MAGIC] During your turn, whenever one of your characters is banished in a challenge, you may draw a card.',
            optional: true,
            when: {
                onCardBanished: (event, context) =>
                    context.source.controller === context.game.actionPhaseActivePlayer &&
                    event.isDefeatedByAttacker &&
                    event.defeatSource?.type === DefeatSourceType.Attack &&
                    event.card.isCharacter() &&
                    event.card.controller === context.source.controller,
            },
            immediateEffect: AbilityHelper.immediateEffects.draw({ amount: 1 }),
        });
    }
}
