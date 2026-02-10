import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { EventName, GainLoreType, KeywordName } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class GrimorumArcanorum extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '67_WHI',
            internalName: 'grimorum arcanorum',
        };
    }

    public override setupCardAbilities (registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addTriggeredAbility({
            title: '[DOCTRINA ADDUCERE] During your turn, whenever an opposing character becomes exerted, gain 1 lore.',
            when: {
                [EventName.OnCardExerted]: (event, context) =>
                    context.source.owner === context.game.actionPhaseActivePlayer &&
                    event.card.owner === context.source.owner.opponent &&
                    event.card.isCharacter()
            },
            immediateEffect: AbilityHelper.immediateEffects.gainLore({
                loreAmount: 1,
                type: GainLoreType.Other
            })
        });

        registrar.addConstantAbility({
            title: '[CELERITAS] Your characters named Demona gain Rush.',
            matchTarget: (card, context) =>
                card.owner === context.source.owner &&
                card.isCharacter() &&
                card.title?.toLowerCase().includes('demona'),
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Rush })
        });
    }
}
