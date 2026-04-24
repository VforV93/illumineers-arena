import TriggeredAbility from '../../core/ability/TriggeredAbility';
import type { Card } from '../../core/card/Card';
import { KeywordName, ZoneName } from '../../core/Constants';
import type Game from '../../core/Game';
import type { ITriggeredAbilityProps } from '../../Interfaces';
import * as Contract from '../../core/utils/Contract';
import { ConditionalSystem } from '../../gameSystems/ConditionalSystem';
import { NoActionSystem } from '../../gameSystems/NoActionSystem';
import { ExertSystem } from '../../gameSystems/ExertSystem';

export class BodyguardAbility extends TriggeredAbility {
    public readonly keyword: KeywordName = KeywordName.Bodyguard;

    public override isKeywordAbility(): boolean {
        return true;
    }

    public static buildAmbushAbilityProperties<TSource extends Card = Card>(): ITriggeredAbilityProps<TSource> {
        return {
            title: 'Bodyguard',
            optional: true,
            when: {
                onCardPlayed: (event, context) => event.card === context.source,
            },
            zoneFilter: ZoneName.Character,
            immediateEffect: new ConditionalSystem({
                condition: true,
                onTrue: new ExertSystem({}),
                onFalse: new NoActionSystem({})
            })
        };
    }

    public constructor(game: Game, card: Card) {
        Contract.assertTrue(card.isCharacter());

        const properties = BodyguardAbility.buildAmbushAbilityProperties();

        super(game, card, properties);
    }
}