import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { RelativePlayer, TargetMode, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


// rules_text: <Shift> 6 {I} \Flood of Power\ When you play this character, each player may put up to 5 cards from their discard into their inkwell facedown and exerted. \The Path Revealed\ 7 {I} — Look at the top 2 cards of your deck. Put one into your hand and the other on the bottom of your deck.

export default class KidaCrystalScion extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '160_WIL',
            internalName: 'kida_crystal scion',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[Flood of Power] When you play this character, each player may put up to 5 cards from their discard into their inkwell facedown and exerted.',
            immediateEffect: AbilityHelper.immediateEffects.sequential([
                AbilityHelper.immediateEffects.selectCard({
                    mode: TargetMode.UpTo,
                    numCards: 5,
                    canChooseNoCards: true,
                    zoneFilter: ZoneName.Discard,
                    controller: RelativePlayer.Self,
                    immediateEffect: AbilityHelper.immediateEffects.inkCard(),
                }),
                AbilityHelper.immediateEffects.selectCard({
                    mode: TargetMode.UpTo,
                    numCards: 5,
                    canChooseNoCards: true,
                    choosingPlayer: RelativePlayer.Opponent,
                    zoneFilter: ZoneName.Discard,
                    controller: RelativePlayer.Opponent,
                    immediateEffect: AbilityHelper.immediateEffects.inkCard(),
                }),
            ]),
        });

        registrar.addActionAbility({
            title: '[The Path Revealed] 7 <INK_COST> — Look at the top 2 cards of your deck. Put one into your hand and the other on the bottom of your deck.',
            cost: AbilityHelper.costs.abilityActivationResourceCost(7),
            immediateEffect: AbilityHelper.immediateEffects.deckSearch({
                activePromptTitle: 'Select a card to put into your hand and the other on the bottom of your deck.',
                searchCount: 2,
                selectCount: 1,
                selectedCardsImmediateEffect: AbilityHelper.immediateEffects.moveSpecificCard(),
                remainingCardsImmediateEffect: AbilityHelper.immediateEffects.moveToBottomOfDeck(),
            }),
        });
    }
}
