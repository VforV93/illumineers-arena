import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType, RelativePlayer, Subtype, TargetMode, ZoneName } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';


// rules_text: PERFECT PAIR You may only have 2 copies of The Glass Slipper in your deck. SEARCH THE KINGDOM Banish this item, <EXERT> one of your Prince characters — Search your deck for a Princess character card and reveal it to all players. Put that card into your hand and shuffle your deck.

export default class TheGlassSlipper extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '44_ARI',
            internalName: 'the glass slipper',
        };
    }

    public override setupCardAbilities (registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[SEARCH THE KINGDOM] Banish this item, <EXERT> one of your Prince characters — Search your deck for a Princess character card and reveal it to all players. Put that card into your hand and shuffle your deck.',
            cost: [
                AbilityHelper.costs.defeatSelf(),
                AbilityHelper.costs.exertCards({
                    cardTypeFilter: CardType.Character,
                    controller: RelativePlayer.Self,
                    zoneFilter: ZoneName.Character,
                    cardCondition: (card) => card.isCharacter() && card.hasSomeSubtype(Subtype.Prince)
                })
            ],
            immediateEffect: AbilityHelper.immediateEffects.deckSearch({
                targetMode: TargetMode.Single,
                revealSelected: true,
                selectCount: 1,
                activePromptTitle: 'Select a Princess character to put into your hand',
                cardCondition: (card) => card.isCharacter() && card.hasSomeSubtype(Subtype.Princess),
                selectedCardsImmediateEffect: AbilityHelper.immediateEffects.moveSpecificCard(),
                shuffleWhenDone: true
            })
        });
    }
}
