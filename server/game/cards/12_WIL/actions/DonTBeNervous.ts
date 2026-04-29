import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { GainLoreType, Subtype } from '../../../core/Constants';
import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';


// rules_text: Search your deck for a Princess character card, reveal that card to all players, and put it into your hand. Then, shuffle your deck. If you have 2 or more Seven Dwarfs characters in play, draw 2 cards and gain 2 lore.

export default class DonTBeNervous extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '65_WIL',
            internalName: 'don\'t be nervous',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Search your deck for a Princess character card, reveal it, and put it into your hand. Then, shuffle your deck. If you have 2 or more Seven Dwarfs characters in play, draw 2 cards and gain 2 lore.',
            immediateEffect: AbilityHelper.immediateEffects.sequential([
                AbilityHelper.immediateEffects.deckSearch({
                    searchCount: -1,
                    selectCount: 1,
                    canChooseFewer: true,
                    revealSelected: true,
                    cardCondition: (card) => card.isCharacter() && card.hasSomeSubtype(Subtype.Princess),
                    selectedCardsImmediateEffect: AbilityHelper.immediateEffects.moveSpecificCard(),
                }),
                AbilityHelper.immediateEffects.conditional((context) => ({
                    condition: () => context.player.getPlayCharacters().filter((c) => c.hasSomeSubtype(Subtype.Seven_Dwarfs)).length >= 2,
                    onTrue: AbilityHelper.immediateEffects.sequential([
                        AbilityHelper.immediateEffects.draw({ amount: 2 }),
                        AbilityHelper.immediateEffects.gainLore({ loreAmount: 2, type: GainLoreType.Other }),
                    ]),
                    onFalse: AbilityHelper.immediateEffects.noAction(),
                })),
            ]),
        });
    }
}
