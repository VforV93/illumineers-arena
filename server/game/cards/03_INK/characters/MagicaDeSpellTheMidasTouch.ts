import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, GainLoreType, RelativePlayer, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Shift 5 (You may pay 5 to play this on top of one of your characters named Magica De Spell.) ALL MINE Whenever this character quests, gain lore equal to the cost of one of your items in play.
// flavor_text: I can feel my powers growing the closer I get to Scrooge's precious dime!

export default class MagicaDeSpellTheMidasTouch extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '49_INK',
            internalName: 'magica de spell_the midas touch',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[ALL MINE] Whenever this character quests, gain lore equal to the cost of one of your items in play.',
            targetResolver: {
                cardTypeFilter: CardType.Item,
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Item,
                cardCondition: (card) => card.hasCost(),
                immediateEffect: AbilityHelper.immediateEffects.gainLore((context) => ({
                    loreAmount: context.target.hasCost() ? context.target.cost : 0,
                    type: GainLoreType.Other,
                })),
            },
        });
    }
}
