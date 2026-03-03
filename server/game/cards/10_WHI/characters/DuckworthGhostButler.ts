import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, EventName, KeywordName, RelativePlayer, WildcardZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


export default class DuckworthGhostButler extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '47_WHI',
            internalName: 'duckworth_ghost butler',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[FINAL ACT] During your turn, when this character is banished, you may put the top card of your deck facedown under one of your characters or locations with Boost.',
            when: {
                [EventName.OnCardBanished]: (event, context) =>
                    event.card === context.source &&
                    context.game.actionPhaseActivePlayer === context.source.owner
            },
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: [CardType.Character, CardType.Location],
                zoneFilter: WildcardZoneName.AnyPlay,
                controller: RelativePlayer.Self,
                cardCondition: (card) => card.hasSomeKeyword(KeywordName.Boost),
                immediateEffect: AbilityHelper.immediateEffects.putCardUnder()
            }
        });
    }
}
