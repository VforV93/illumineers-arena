import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { AbilityRestriction, CardType, PlayType, ZoneName } from '../../../core/Constants';
import { CostAdjustType } from '../../../core/cost/CostAdjuster';
import * as CostAdjusterFactory from '../../../core/cost/CostAdjusterFactory';
import type { IPlayCardActionOverrides } from '../../../core/card/baseClasses/PlayableCard';
import type { PlayCardAction } from '../../../core/ability/PlayCardAction';
import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: \Welcome Back, Sir\ If you have a character named Fat Cat in play, you may play this card for free. \Cool Cats Only\ Your locations can't be challenged by characters with cost 2 or less.

export default class ClubDoor extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '202_WIL',
            internalName: 'club door',
        };
    }

    public override getPlayCardActions(propertyOverrides: IPlayCardActionOverrides = null): PlayCardAction[] {
        const actions = super.getPlayCardActions(propertyOverrides);
        if (this.zoneName === ZoneName.Hand && this.controller?.hasCardInPlayWithTitle('Fat Cat', CardType.Character)) {
            actions.push(
                this.buildPlayCardAction({
                    playType: PlayType.PlayFromHand,
                    title: '[Welcome Back, Sir] If you have a character named Fat Cat in play, play this card for free.',
                    costAdjusters: [CostAdjusterFactory.create(this.game, this, { costAdjustType: CostAdjustType.Free })],
                    ...propertyOverrides,
                })
            );
        }
        return actions;
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addConstantAbility({
            title: '[Cool Cats Only] Your locations can\'t be challenged by characters with cost 2 or less.',
            matchTarget: (card, context) => card.isLocation() && card.controller === context.source.controller,
            ongoingEffect: AbilityHelper.ongoingEffects.cardCannot({
                cannot: AbilityRestriction.BeAttacked,
                restrictedActionCondition: (context, _source) =>
                    context.source.isCharacter() &&
                    context.source.hasCost() &&
                    context.source.cost <= 2,
            }),
        });
    }
}
