import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordWithCostValues } from '../../../core/ability/KeywordInstance';
import { CardType, GainLoreType, KeywordName, KeywordShiftType, RelativePlayer, TargetMode, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import type { StateWatcherRegistrar } from '../../../core/stateWatcher/StateWatcherRegistrar';
import type { CardsLeftDiscardThisTurnWatcher } from '../../../stateWatchers/CardsLeftDiscardThisTurnWatcher';
import type { KeywordInstance } from '../../../core/ability/KeywordInstance';

export default class AnnaSoothingSister extends CharacterCard {
    private cardsLeftDiscardThisTurnWatcher: CardsLeftDiscardThisTurnWatcher;

    protected override getImplementationId() {
        return {
            id: '50_WSP',
            internalName: 'anna_soothing sister'
        };
    }

    protected override setupStateWatchers(registrar: StateWatcherRegistrar): void {
        this.cardsLeftDiscardThisTurnWatcher = AbilityHelper.stateWatchers.cardsLeftDiscardThisTurn(registrar, this);
    }

    protected override getKeywords(): KeywordInstance[] {
        const keywords = super.getKeywords();

        if (this.cardsLeftDiscardThisTurnWatcher?.someCardLeftDiscard() && !keywords.some((keyword) => keyword.valueOf() === KeywordName.Shift)) {
            keywords.push(
                KeywordWithCostValues.getKeywordWithCostValuesFromShiftParams(
                    KeywordName.Shift,
                    this,
                    { value: 0, type: KeywordShiftType.Default }
                )
            );
        }

        return keywords;
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[WARM HEART] Whenever this character quests, you may gain lore equal to the lore of a character card in your discard. If you do, put that card on the bottom of your deck.',
            targetResolver: {
                canChooseNoCards: true,
                mode: TargetMode.Exactly,
                numCards: 1,
                activePromptTitle: 'Gain lore equal to the lore of a character card in your discard',
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Discard,
                controller: RelativePlayer.Self,
                immediateEffect: AbilityHelper.immediateEffects.noAction({ hasLegalTarget: true })
            },
            then: (thenContext) => ({
                title: 'Put that card on the bottom of your deck.',
                thenCondition: () => thenContext.target.length > 0,
                immediateEffect: AbilityHelper.immediateEffects.sequential([
                    AbilityHelper.immediateEffects.gainLore({
                        type: GainLoreType.Other,
                        loreAmount: thenContext.target[0].getQuestValue()
                    }),
                    AbilityHelper.immediateEffects.moveToBottomOfDeck({
                        target: thenContext.target,
                        controller: RelativePlayer.Self
                    })
                ])
            })
        });
    }
}
