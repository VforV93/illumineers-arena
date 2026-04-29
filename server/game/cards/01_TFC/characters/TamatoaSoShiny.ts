import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: WHAT HAVE WE HERE? When you play this character and whenever he quests, you may return an item card from your discard to your hand. GLAM This character gets +1 for each item you have in play.
// flavor_text: Watch me dazzle like a diamond in the rough!

export default class TamatoaSoShiny extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '159_TFC',
            internalName: 'tamatoa_so shiny!',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[WHAT HAVE WE HERE?] When you play this character, you may return an item card from your discard to your hand.',
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Item,
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Discard,
                immediateEffect: AbilityHelper.immediateEffects.returnToHand(),
            },
        });

        registrar.addWhenQuestTriggeredAbility({
            title: '[WHAT HAVE WE HERE?] Whenever this character quests, you may return an item card from your discard to your hand.',
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Item,
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Discard,
                immediateEffect: AbilityHelper.immediateEffects.returnToHand(),
            },
        });

        registrar.addConstantAbility({
            title: '[GLAM] This character gets +1 <STRENGTH> for each item you have in play.',
            matchTarget: (card, context) => card === context.source,
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats((_card, context) => ({
                strength: context.source.controller.getPlayItems().length,
                willpower: 0,
                lore: 0,
                moveCost: 0,
                singerValue: 0,
            })),
        });
    }
}
