import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


// rules_text: <Shift> 4 {I} (You may pay 4 {I} to play this on top of one of your characters named Lyle Tiberius Rourke.) \Plan's Changed\ When you play this character, put the top 2 cards of your deck into your discard. Then, you may return an action card with cost 4 or less from your discard to your hand.

export default class LyleTiberiusRourkeCrystallizedCommander extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '103_WIL',
            internalName: 'lyle tiberius rourke_crystallized commander',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[Plan\'s Changed] When you play this character, put the top 2 cards of your deck into your discard. Then, you may return an action card with cost 4 or less from your discard to your hand.',
            immediateEffect: AbilityHelper.immediateEffects.discardFromDeck((context) => ({
                target: context.player,
                amount: 2,
            })),
            then: {
                title: 'Return an action card with cost 4 or less from your discard to your hand.',
                targetResolver: {
                    canChooseNoCards: true,
                    zoneFilter: ZoneName.Discard,
                    cardTypeFilter: CardType.Action,
                    controller: RelativePlayer.Self,
                    cardCondition: (card) => card.hasCost() && card.cost <= 4,
                    immediateEffect: AbilityHelper.immediateEffects.returnToHand(),
                },
            },
        });
    }
}
