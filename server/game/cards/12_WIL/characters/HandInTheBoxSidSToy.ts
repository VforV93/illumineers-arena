import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { PlayType, Subtype, ZoneName } from '../../../core/Constants';
import { CostAdjustType } from '../../../core/cost/CostAdjuster';
import * as CostAdjusterFactory from '../../../core/cost/CostAdjusterFactory';
import type { IPlayCardActionOverrides } from '../../../core/card/baseClasses/PlayableCard';
import type { IPlayCardActionProperties, PlayCardAction } from '../../../core/ability/PlayCardAction';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Spring-Loaded\ You may put a Toy character card from your discard on the bottom of your deck to play this character for free.
// flavor_text: “Ah! How does that still startle me every time?” —Woody

export default class HandInTheBoxSidSToy extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '114_WIL',
            internalName: 'hand-in-the-box_sid\'s toy',
        };
    }

    private static generateAlternatePlayProperties(
        card: HandInTheBoxSidSToy,
        propertyOverrides: IPlayCardActionOverrides = null
    ): IPlayCardActionProperties {
        const toyBottomCost = AbilityHelper.costs.moveCardToBottomOfDeckFromOwnDiscard({
            cardCondition: (c) => c.isCharacter() && c.hasSomeSubtype(Subtype.Toy),
        });
        return {
            playType: PlayType.PlayFromHand,
            title: '[Spring-Loaded] Put a Toy character card from your discard on the bottom of your deck to play this character for free.',
            costAdjusters: [CostAdjusterFactory.create(card.game, card, { costAdjustType: CostAdjustType.Free })],
            additionalCosts: [toyBottomCost],
            ...propertyOverrides,
        };
    }

    public override getPlayCardActions(propertyOverrides: IPlayCardActionOverrides = null): PlayCardAction[] {
        const actions = super.getPlayCardActions(propertyOverrides);
        if (this.zoneName === ZoneName.Hand) {
            actions.push(
                this.buildPlayCardAction(
                    HandInTheBoxSidSToy.generateAlternatePlayProperties(this, propertyOverrides)
                )
            );
        }
        return actions;
    }

    public override setupCardAbilities(_registrar: ICharacterAbilityRegistar<this>) {
        this.addPrintedTextAbility({ name: '[Spring-Loaded]', text: 'You may put a Toy character card from your discard on the bottom of your deck to play this character for free.' });
    }
}
