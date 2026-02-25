// rules_text: Shuffle chosen card from your discard into your deck. Reveal the top card of your deck. If it has the same name as the chosen card, you may play the revealed card for free. Otherwise, put it into your hand.

import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import { CardType, WildcardCardType, RelativePlayer, ZoneName } from '../../../core/Constants';
import * as Helpers from '../../../core/utils/Helpers';
import { CostAdjustType } from '../../../core/cost/CostAdjuster';

import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class WeKnowTheWay extends SongCard {
    protected override getImplementationId() {
        return {
            id: '61_SSK',
            internalName: 'we know the way',
        };
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Shuffle chosen card from your discard into your deck. Reveal the top card of your deck. If it has the same name as the chosen card, you may play it for free. Otherwise, put it into your hand.',
            targetResolver: {
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Discard,
                cardTypeFilter: WildcardCardType.Any,
                immediateEffect: AbilityHelper.immediateEffects.moveToBottomOfDeck({ shuffle: true })
            },
            ifYouDo: (context) => ({
                title: 'Reveal the top card of your deck.',
                immediateEffect: AbilityHelper.immediateEffects.conditional((ifYouDoContext) => {
                    const topCard = ifYouDoContext.player.getTopCardOfDeck();
                    if (!topCard) {
                        return { condition: () => false, onTrue: AbilityHelper.immediateEffects.noAction(), onFalse: AbilityHelper.immediateEffects.noAction() };
                    }
                    const chosenCardTitle = Helpers.asArray(context.target)[0]?.title;
                    return {
                        condition: () => topCard.title === chosenCardTitle,
                        onTrue: AbilityHelper.immediateEffects.optional({
                            title: `Play ${topCard.title} for free?`,
                            playerChoosingOptional: RelativePlayer.Self,
                            innerSystem: AbilityHelper.immediateEffects.playCardFromOutOfPlay({
                                playAsType: topCard.isCharacter() ? CardType.Character : topCard.isItem() ? CardType.Item : CardType.Location,
                                adjustCost: { costAdjustType: CostAdjustType.Free },
                                target: topCard
                            })
                        }),
                        onFalse: AbilityHelper.immediateEffects.moveSpecificCard({
                            target: topCard
                        })
                    };
                })
            })
        });
    }
}
