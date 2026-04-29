import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { RelativePlayer, TargetMode, PlayType, ZoneName } from '../../../core/Constants';
import { CostAdjustType } from '../../../core/cost/CostAdjuster';
import * as CostAdjusterFactory from '../../../core/cost/CostAdjusterFactory';
import type { IPlayCardActionOverrides } from '../../../core/card/baseClasses/PlayableCard';
import type { IPlayCardActionProperties, PlayCardAction } from '../../../core/ability/PlayCardAction';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class ScroogeMcDuckResourcefulMiser extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '154_ARI',
            internalName: 'scrooge mcduck_resourceful miser',
        };
    }

    private static generateAlternatePlayProperties(
        card: ScroogeMcDuckResourcefulMiser,
        propertyOverrides: IPlayCardActionOverrides = null
    ): IPlayCardActionProperties {
        const exertItemsCost = AbilityHelper.costs.exertCards({
            mode: TargetMode.Exactly,
            numCards: 4,
            zoneFilter: ZoneName.Item,
            controller: RelativePlayer.Self,
        });
        return {
            playType: PlayType.PlayFromHand,
            title: '[PUT IT TO GOOD USE] Exert 4 of your items to play this character for free.',
            costAdjusters: [CostAdjusterFactory.create(card.game, card, { costAdjustType: CostAdjustType.Free })],
            additionalCosts: [exertItemsCost],
            ...propertyOverrides,
        };
    }

    public override getPlayCardActions(propertyOverrides: IPlayCardActionOverrides = null): PlayCardAction[] {
        const actions = super.getPlayCardActions(propertyOverrides);
        if (this.zoneName === ZoneName.Hand) {
            actions.push(
                this.buildPlayCardAction(
                    ScroogeMcDuckResourcefulMiser.generateAlternatePlayProperties(this, propertyOverrides)
                )
            );
        }
        return actions;
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        this.addPrintedTextAbility({ name: '[PUT IT TO GOOD USE]', text: 'You may exert 4 items of yours to play this character for free.' });
        // FORTUNE HUNTER — When you play this character, look at the top 4 cards of your deck.
        // You may reveal an item card and put it into your hand. Put the rest on the bottom of your deck in any order.
        registrar.addWhenPlayedAbility({
            title: '[FORTUNE HUNTER] When you play this character, look at the top 4 cards of your deck. You may reveal an item card and put it into your hand. Put the rest on the bottom of your deck in any order.',
            immediateEffect: AbilityHelper.immediateEffects.deckSearch({
                targetMode: TargetMode.UpTo,
                canChooseFewer: true,
                revealSelected: true,
                selectCount: 1,
                searchCount: 4,
                cardCondition: (card) => card.isItem(),
                selectedCardsImmediateEffect: AbilityHelper.immediateEffects.moveSpecificCard(),
                orderRemainingCards: true
            })
        });
    }
}
