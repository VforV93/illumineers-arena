import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { TargetMode } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Bird's-Eye View\ When you play this character, you may reveal the top card of your deck. If it's a character card, you may put it into your hand. Otherwise, put it on the bottom of your deck.
// flavor_text: “They're not lost. I just haven't found 'em yet!”

export default class MontereyJackWatchfulRanger extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '2_WIL',
            internalName: 'monterey jack_watchful ranger',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[Bird\'s-Eye View] When you play this character, you may reveal the top card of your deck. If it\'s a character card, you may put it into your hand. Otherwise, put it on the bottom of your deck.',
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.deckSearch({
                targetMode: TargetMode.UpTo,
                canChooseFewer: true,
                revealSelected: true,
                searchCount: 1,
                selectCount: 1,
                cardCondition: (card) => card.isCharacter(),
                selectedCardsImmediateEffect: AbilityHelper.immediateEffects.moveSpecificCard(),
                orderRemainingCards: false,
            }),
        });
    }
}
