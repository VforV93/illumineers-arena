import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';
import * as AbilityLimit from '../../../core/ability/AbilityLimit';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: TIME TO UPGRADE Whenever this character quests, you may return one of your items to your hand to pay 2 less for the next item you play this turn.

export default class YokaiEnigmaticInventor extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '143_AZS',
            internalName: 'yokai_enigmatic inventor',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[TIME TO UPGRADE] Whenever this character quests, you may return one of your items to your hand to pay 2 less for the next item you play this turn.',
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Item,
                zoneFilter: ZoneName.Item,
                controller: RelativePlayer.Self,
                immediateEffect: AbilityHelper.immediateEffects.returnToHand()
            },
            ifYouDo: (ifYouDoContext) => ({
                title: 'Pay 2 less for the next item you play this turn.',
                thenCondition: () => (ifYouDoContext.target?.length ?? 0) > 0,
                immediateEffect: AbilityHelper.immediateEffects.forThisPhasePlayerEffect({
                    ongoingEffectDescription: 'pay 2 less for the next item played by',
                    ongoingEffectTargetDescription: 'them',
                    effect: AbilityHelper.ongoingEffects.decreaseCost({
                        cardTypeFilter: CardType.Item,
                        limit: AbilityLimit.perRound(1),
                        amount: 2
                    })
                })
            })
        });
    }
}
