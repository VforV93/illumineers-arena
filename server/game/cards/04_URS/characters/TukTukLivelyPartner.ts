import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, TargetMode, ZoneName } from '../../../core/Constants';
import * as Helpers from '../../../core/utils/Helpers';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Evasive (Only characters with Evasive can challenge this character.)
//             ON A ROLL When you play this character, you may move him and one of your other characters to the same location for free. The other character gets +2 <STRENGTH> this turn.
export default class TukTukLivelyPartner extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '127_URS',
            internalName: 'tuk tuk_lively partner',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[ON A ROLL] When you play this character, you may move him and one of your other characters to the same location for free. The other character gets +2 <STRENGTH> this turn.',
            targetResolver: {
                canChooseNoCards: true,
                mode: TargetMode.Exactly,
                numCards: 1,
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Character,
                cardCondition: (card, context) => card !== context.source,
                immediateEffect: AbilityHelper.immediateEffects.noAction({ hasLegalTarget: true }),
            },
            ifYouDo: (ifYouDoContext) => ({
                title: 'Choose a location to move to.',
                ifYouDoCondition: () => Helpers.asArray(ifYouDoContext.target).length > 0,
                targetResolver: {
                    cardTypeFilter: CardType.Location,
                    controller: RelativePlayer.Self,
                    zoneFilter: ZoneName.Location,
                    cardCondition: (card, context) =>
                        card.isLocation() && context.source.owner.getPlayLocations().includes(card),
                    immediateEffect: AbilityHelper.immediateEffects.sequential([
                        AbilityHelper.immediateEffects.moveToLocation({
                            ignoreMoveCost: true,
                            charactersToMove: [ifYouDoContext.source, ifYouDoContext.target[0]],
                        }),
                        AbilityHelper.immediateEffects.forThisTurnCardEffect({
                            target: ifYouDoContext.target,
                            effect: AbilityHelper.ongoingEffects.modifyStats({
                                strength: 2,
                                willpower: 0,
                                lore: 0,
                                moveCost: 0,
                                singerValue: 0,
                            }),
                        }),
                    ]),
                },
            }),
        });
    }
}
