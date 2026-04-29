import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';
import { CostAdjustType } from '../../../core/cost/CostAdjuster';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import type { StateWatcherRegistrar } from '../../../core/stateWatcher/StateWatcherRegistrar';
import type { CardsPutUnderThisPhaseWatcher } from '../../../stateWatchers/CardsPutUnderThisPhaseWatcher';


export default class LadyTremaineSinisterSocialite extends CharacterCard {
    private cardsPutUnderWatcher: CardsPutUnderThisPhaseWatcher;

    protected override getImplementationId () {
        return {
            id: '124_WHI',
            internalName: 'lady tremaine_sinister socialite',
        };
    }

    protected override setupStateWatchers (registrar: StateWatcherRegistrar): void {
        this.cardsPutUnderWatcher = AbilityHelper.stateWatchers.cardsPutUnderThisPhase(registrar, this);
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[EXPEDIENT SCHEMES] Whenever this character quests, if you\'ve put a card under her this turn, you may play an action with cost 5 or less from your discard for free, then put that action card on the bottom of your deck instead of into your discard.',
            immediateEffect: AbilityHelper.immediateEffects.conditional({
                condition: (context) => {
                    const putUnderEntries = this.cardsPutUnderWatcher.getCurrentValue();
                    return putUnderEntries.some((e) => e.hostCard === context.source);
                },
                onTrue: AbilityHelper.immediateEffects.selectCard({
                    canChooseNoCards: true,
                    cardTypeFilter: CardType.Action,
                    zoneFilter: ZoneName.Discard,
                    controller: RelativePlayer.Self,
                    cardCondition: (card) => card.isAction() && card.hasCost() && card.cost <= 5,
                    immediateEffect: AbilityHelper.immediateEffects.sequential((context) => {
                        const chosenAction = context.target;
                        return [
                            AbilityHelper.immediateEffects.playCardFromOutOfPlay({
                                playAsType: CardType.Action,
                                target: chosenAction,
                                adjustCost: { costAdjustType: CostAdjustType.Free }
                            }),
                            AbilityHelper.immediateEffects.moveToBottomOfDeck({ target: chosenAction })
                        ];
                    })
                }),
                onFalse: AbilityHelper.immediateEffects.noAction()
            })
        });
    }
}
