import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \There You Are!\ When you play this character, you may return a character card with 4 {W} or more from your discard to your hand. \Friendly Assist\ Your characters named Dale get +1 {W}.

export default class ChipRetrievalExpert extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '14_WIL',
            internalName: 'chip_retrieval expert',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[There You Are!] When you play this character, you may return a character card with 4 <WILLPOWER> or more from your discard to your hand.',
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Discard,
                cardCondition: (card) => card.isCharacter() && card.getWillpower() >= 4,
                immediateEffect: AbilityHelper.immediateEffects.returnToHand(),
            },
        });

        registrar.addConstantAbility({
            title: '[Friendly Assist] Your characters named Dale get +1 <WILLPOWER>.',
            matchTarget: (card, context) =>
                card.isCharacter() &&
                card.controller === context.source.controller &&
                card.hasName('Dale'),
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({ strength: 0, willpower: 1, lore: 0, moveCost: 0, singerValue: 0 }),
        });
    }
}
