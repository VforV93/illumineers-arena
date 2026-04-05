import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, EventName, RelativePlayer, WildcardZoneName } from '../../../core/Constants';
import { DefeatSourceType } from '../../../IDamageOrDefeatSource';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class MickeyMouseBobCratchit extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '159_WSP',
            internalName: 'mickey mouse_bob cratchit'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[HARD WORK] Whenever this character quests, put the top card of your deck facedown under him.',
            immediateEffect: AbilityHelper.immediateEffects.putCardUnder((context) => ({ target: context.source }))
        });

        registrar.addTriggeredAbility({
            title: '[A GIVING HEART] When this character is banished in a challenge, you may put all cards that were under him under another chosen character or location of yours.',
            when: {
                [EventName.OnCardBanished]: (event, context) =>
                    event.card === context.source &&
                    event.defeatSource?.type === DefeatSourceType.Attack
            },
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: [CardType.Character, CardType.Location],
                zoneFilter: WildcardZoneName.AnyPlay,
                controller: RelativePlayer.Self,
                immediateEffect: AbilityHelper.immediateEffects.putSpecificCardsUnder((context) => ({
                    target: context.target,
                    cards: context.event?.lastKnownInformation?.cardsUnder ?? []
                }))
            }
        });
    }
}
